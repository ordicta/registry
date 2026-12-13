struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash22_0( p_0 : vec2<f32>) -> vec2<f32>
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

fn hash21_0( p_1 : vec2<f32>) -> f32
{
    var _S2 : f32 = p_1.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S2, p_1.y, _S2) * vec3<f32>(0.1031000018119812f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.x + q_3.y) * q_3.z);
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S3 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S3 / (vec3<f32>(1.0f) + _S3);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S4 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const _S5 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S5;
    loop
    {
        if((i_0 < i32(6)))
        {
        }
        else
        {
            break;
        }
        var _S6 : f32 = f32(i_0);
        var depth_0 : f32 = fract(_S6 / 6.0f - time_1 * 0.11999999731779099f);
        var p_2 : vec2<f32> = _S4 * vec2<f32>(mix(16.0f, 0.60000002384185791f, depth_0)) + vec2<f32>((_S6 * 37.0f));
        var ip_0 : vec2<f32> = floor(p_2);
        var _S7 : vec2<f32> = vec2<f32>(0.5f);
        var col_1 : vec3<f32> = col_0 + vec3<f32>((0.019999999552965164f / (length(fract(p_2) - _S7 - (hash22_0(ip_0) - _S7) * vec2<f32>(0.69999998807907104f)) + 0.019999999552965164f) * step(0.69999998807907104f, hash21_0(ip_0 + vec2<f32>(3.0f))) * (depth_0 * smoothstep(1.0f, 0.89999997615814209f, depth_0)))) * mix(vec3<f32>(0.60000002384185791f, 0.69999998807907104f, 1.0f), vec3<f32>(1.0f, 0.85000002384185791f, 0.69999998807907104f), vec3<f32>(hash21_0(ip_0)));
        i_0 = i_0 + i32(1);
        col_0 = col_1;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S8 : f32 = pos_0.x;
    var _S9 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S9 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    var _S10 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S8, _S9), u_0.resolution_0, u_0.time_0) );
    return _S10;
}


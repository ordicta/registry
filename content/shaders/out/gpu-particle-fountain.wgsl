struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S2 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S2 / (vec3<f32>(1.0f) + _S2);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var _S3 : vec3<f32> = mix(vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.05000000074505806f), vec3<f32>(0.05000000074505806f, 0.029999999329447746f, 0.079999998211860657f), vec3<f32>((p_1.y * 0.5f + 0.5f)));
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S3;
    loop
    {
        if((i_0 < i32(700)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var life_0 : f32 = 2.2000000476837158f + hash21_0(vec2<f32>(fi_0, 1.0f)) * 0.80000001192092896f;
        var age_0 : f32 = modf1_0(time_1 + hash21_0(vec2<f32>(fi_0, 2.0f)) * life_0, life_0);
        var a_0 : f32 = (hash21_0(vec2<f32>(fi_0, 3.0f)) - 0.5f) * 1.2000000476837158f;
        var depth_0 : f32 = hash21_0(vec2<f32>(fi_0, 5.0f));
        const _S4 : vec2<f32> = vec2<f32>(0.0f, -0.89999997615814209f);
        var _S5 : vec2<f32> = vec2<f32>(age_0);
        var pos_0 : vec2<f32> = _S4 + vec2<f32>(sin(a_0), cos(a_0) * 1.2999999523162842f) * vec2<f32>((1.6000000238418579f + hash21_0(vec2<f32>(fi_0, 4.0f)))) * _S5 + _S4 * _S5 * _S5;
        pos_0[i32(0)] = pos_0[i32(0)] + (depth_0 - 0.5f) * 0.30000001192092896f * age_0;
        var d_0 : vec2<f32> = p_1 - pos_0;
        var size_0 : f32 = 0.0060000000521540642f + 0.0060000000521540642f * depth_0;
        var col_1 : vec3<f32> = col_0 + mix(vec3<f32>(1.0f, 0.89999997615814209f, 0.5f), vec3<f32>(0.89999997615814209f, 0.25f, 0.10000000149011612f), vec3<f32>((age_0 / life_0))) * vec3<f32>((size_0 * 0.019999999552965164f / (dot(d_0, d_0) + size_0 * 0.012000000104308128f))) * vec3<f32>(((1.0f - age_0 / life_0) * smoothstep(0.0f, 0.05000000074505806f, age_0))) * vec3<f32>(0.89999997615814209f) * vec3<f32>((0.5f + depth_0));
        i_0 = i_0 + i32(1);
        col_0 = col_1;
    }
    var _S6 : vec2<f32> = (p_1 - vec2<f32>(0.0f, -0.92000001668930054f)) * vec2<f32>(0.40000000596046448f, 1.0f);
    return vec4<f32>(gammaOut_0(tonemap_0(col_0 + vec3<f32>(0.40000000596046448f, 0.5f, 0.80000001192092896f) * vec3<f32>(0.0020000000949949026f) / vec3<f32>((dot(_S6, _S6) + 0.0020000000949949026f)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_1 : vec4<f32>) -> pixelOutput_0
{
    var _S7 : f32 = pos_1.x;
    var _S8 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S8 = u_0.resolution_0.y - pos_1.y;
    }
    else
    {
        _S8 = pos_1.y;
    }
    var _S9 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S7, _S8), u_0.resolution_0, u_0.time_0) );
    return _S9;
}


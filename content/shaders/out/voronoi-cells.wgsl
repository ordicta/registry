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

fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S3 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_2 : vec2<f32> = fragCoord_0 / vec2<f32>(res_0.y) * vec2<f32>(6.0f);
    var _S4 : vec2<f32> = floor(p_2);
    var _S5 : vec2<f32> = fract(p_2);
    const _S6 : vec2<f32> = vec2<f32>(0.0f, 0.0f);
    var d1_0 : f32 = 8.0f;
    var d2_0 : f32 = 8.0f;
    var id_0 : vec2<f32> = _S6;
    var j_0 : i32 = i32(-1);
    loop
    {
        if((j_0 <= i32(1)))
        {
        }
        else
        {
            break;
        }
        var d1_1 : f32 = d1_0;
        var d2_1 : f32 = d2_0;
        var id_1 : vec2<f32> = id_0;
        var i_0 : i32 = i32(-1);
        loop
        {
            if((i_0 <= i32(1)))
            {
            }
            else
            {
                break;
            }
            var g_0 : vec2<f32> = vec2<f32>(f32(i_0), f32(j_0));
            var _S7 : vec2<f32> = _S4 + g_0;
            var d_1 : f32 = length(g_0 + (vec2<f32>(0.5f) + vec2<f32>(0.40000000596046448f) * sin(vec2<f32>((time_1 * 0.80000001192092896f)) + vec2<f32>(6.2831854820251465f) * hash22_0(_S7))) - _S5);
            if((d_1 < d1_1))
            {
                var _S8 : f32 = d1_1;
                d1_1 = d_1;
                d2_1 = _S8;
                id_1 = _S7;
            }
            else
            {
                var d2_2 : f32;
                if((d_1 < d2_1))
                {
                    d2_2 = d_1;
                }
                else
                {
                    d2_2 = d2_1;
                }
                d2_1 = d2_2;
            }
            i_0 = i_0 + i32(1);
        }
        var _S9 : i32 = j_0 + i32(1);
        d1_0 = d1_1;
        d2_0 = d2_1;
        id_0 = id_1;
        j_0 = _S9;
    }
    return vec4<f32>(rainbow_0(hash21_0(id_0) * 0.69999998807907104f + 0.10000000149011612f) * vec3<f32>((0.55000001192092896f + 0.44999998807907104f * (1.0f - d1_0))) * vec3<f32>(smoothstep(0.019999999552965164f, 0.079999998211860657f, d2_0 - d1_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}


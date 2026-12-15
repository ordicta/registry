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

fn worley2_0( p_1 : vec2<f32>,  t_0 : f32) -> vec2<f32>
{
    var _S2 : vec2<f32> = floor(p_1);
    var _S3 : vec2<f32> = fract(p_1);
    var f1_0 : f32 = 8.0f;
    var f2_0 : f32 = 8.0f;
    var y_0 : i32 = i32(-1);
    loop
    {
        if((y_0 <= i32(1)))
        {
        }
        else
        {
            break;
        }
        var f1_1 : f32 = f1_0;
        var f2_1 : f32 = f2_0;
        var x_0 : i32 = i32(-1);
        loop
        {
            if((x_0 <= i32(1)))
            {
            }
            else
            {
                break;
            }
            var g_0 : vec2<f32> = vec2<f32>(f32(x_0), f32(y_0));
            var d_0 : f32 = length(g_0 + (vec2<f32>(0.5f) + vec2<f32>(0.40000000596046448f) * sin(vec2<f32>((t_0 * 0.60000002384185791f)) + vec2<f32>(6.2831854820251465f) * hash22_0(_S2 + g_0))) - _S3);
            if((d_0 < f1_1))
            {
                var _S4 : f32 = f1_1;
                f1_1 = d_0;
                f2_1 = _S4;
            }
            else
            {
                var f2_2 : f32;
                if((d_0 < f2_1))
                {
                    f2_2 = d_0;
                }
                else
                {
                    f2_2 = f2_1;
                }
                f2_1 = f2_2;
            }
            x_0 = x_0 + i32(1);
        }
        var _S5 : i32 = y_0 + i32(1);
        f1_0 = f1_1;
        f2_0 = f2_1;
        y_0 = _S5;
    }
    return vec2<f32>(f1_0, f2_0);
}

fn gammaOut_0( c_0 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_0), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var w_0 : vec2<f32> = worley2_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(4.0f) + vec2<f32>(time_1 * 0.10000000149011612f, 0.0f), time_1);
    var _S6 : f32 = fragCoord_0.x;
    var _S7 : f32 = res_0.x * 0.5f;
    var col_0 : vec3<f32>;
    if((_S6 < _S7))
    {
        col_0 = mix(vec3<f32>(0.94999998807907104f, 0.85000002384185791f, 0.60000002384185791f), vec3<f32>(0.25f, 0.11999999731779099f, 0.30000001192092896f), vec3<f32>(smoothstep(0.0f, 0.89999997615814209f, w_0.x)));
    }
    else
    {
        var e_0 : f32 = w_0.y - w_0.x;
        col_0 = mix(vec3<f32>(0.05000000074505806f, 0.079999998211860657f, 0.11999999731779099f), vec3<f32>(0.30000001192092896f, 0.80000001192092896f, 0.85000002384185791f), vec3<f32>(smoothstep(0.0f, 0.5f, e_0))) + vec3<f32>(1.0f, 0.89999997615814209f, 0.60000002384185791f) * vec3<f32>(smoothstep(0.079999998211860657f, 0.0f, e_0)) * vec3<f32>(0.60000002384185791f);
    }
    if(((abs(_S6 - _S7)) < 1.5f))
    {
        col_0 = vec3<f32>(1.0f, 1.0f, 1.0f);
    }
    return vec4<f32>(gammaOut_0(col_0), 1.0f);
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

